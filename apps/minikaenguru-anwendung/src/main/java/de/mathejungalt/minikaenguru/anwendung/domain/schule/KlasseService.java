package de.mathejungalt.minikaenguru.anwendung.domain.schule;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import io.quarkus.security.identity.SecurityIdentity;

import de.mathejungalt.minikaenguru.anwendung.domain.generated.KindRequest;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Klasse;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schulkind;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerbsergebnis;
import de.mathejungalt.minikaenguru.anwendung.domain.utils.MappingUtils;
import de.mathejungalt.minikaenguru.anwendung.domain.utils.PunkteFormatter;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.authorization.AuthorizationKey;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.authorization.KuerzelZugriff;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.KindDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.LoesungszettelDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.KindEntity;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.LoesungszettelEntity;

/**
 * KlasseService.
 */
@ApplicationScoped
public class KlasseService {

    @Inject
    SchuleService schuleService;

    @Inject
    KindDao kindDao;

    @Inject
    LoesungszettelDao loesungszettelDao;

    @Inject
    SecurityIdentity securityIdentity;

    @Inject
    Clock clock;

    /**
     * Läd die Kinder der gegebenen Klasse.
     *
     * @param schulkuerzel String
     * @param klasseId     String
     * @return List
     */
    @KuerzelZugriff("klasse: kinder laden")
    public List<Schulkind> loadKinder(@AuthorizationKey final String schulkuerzel, final String klasseId) {

        List<KindEntity> kindEntities = kindDao.findKinderByKlasseId(klasseId);

        return this.mapFromDb(kindEntities);
    }

    /**
     * Legt ein neues Kind an.
     *
     * @param schulkuerzel String
     * @param klasseId     String
     * @param kindRequest  KindRequest
     * @return List
     */
    @KuerzelZugriff("klasse: kind anlegen")
    public List<Schulkind> kindAnlegen(@AuthorizationKey final String schulkuerzel, final String klasseId,
            final KindRequest kindRequest) {

        // einmal die Klasse laden um ein 404 zu erzeugen, wenn es sie nicht gibt.
        schuleService.loadKlasse(schulkuerzel, klasseId);

        final String ownUuid = securityIdentity.getPrincipal().getName();
        final String uuid = UUID.randomUUID().toString();
        final LocalDateTime now = LocalDateTime.now(clock);

        final KindEntity kindEntity = KindEntity
                .builder()
                .uuid(uuid)
                .vorname(kindRequest.getVorname())
                .nachname(kindRequest.getNachname())
                .zusatz(kindRequest.getZusatz())
                .sprache(kindRequest.getSprache())
                .klassenstufe(kindRequest.getKlassenstufe())
                .klasseId(klasseId)
                .createdAt(now)
                .createdBy(ownUuid)
                .build();

        kindDao.insertKind(kindEntity);
        return loadKinder(schulkuerzel, klasseId);
    }

    List<Schulkind> mapFromDb(final List<KindEntity> kindEntities) {

        final List<Schulkind> result = new ArrayList<>();
        final Map<KindKey, List<Schulkind>> groupedKinder = new HashMap<>();

        for (KindEntity entity : kindEntities) {

            final Schulkind schulkind = new Schulkind()
                    .klasseId(entity.getKlasseId())
                    .klassenstufe(entity.getKlassenstufe())
                    .nachname(entity.getNachname())
                    .vorname(entity.getVorname())
                    .zusatz(entity.getZusatz())
                    .sprache(entity.getSprache())
                    .version(entity.getVersion())
                    .wettbewerbsergebnis(getWettbewerbsergebnis(entity.getLoesungszettelId()));

            result.add(schulkind);

            final KindKey key = getKindKey(schulkind);

            List<Schulkind> value = groupedKinder.get(key);
            if (value == null) {
                value = new ArrayList<>();
            }
            value.add(schulkind);
            groupedKinder.put(key, value);
        }

        result.forEach(kind -> {
            List<Schulkind> kinder = groupedKinder.get(getKindKey(kind));
            kind.setPotenzielleDublette(kinder.size() > 0);
        });

        return result;
    }

    private KindKey getKindKey(final Schulkind schulkind) {
        return KindKey
                .builder()
                .klassenstufe(schulkind.getKlassenstufe())
                .nachname(MappingUtils.normalizeToLowerCaseNullSafe(schulkind.getNachname()))
                .sprache(schulkind.getSprache())
                .vorname(MappingUtils.normalizeToLowerCaseNullSafe(schulkind.getVorname()))
                .zusatz(MappingUtils.normalizeToLowerCaseNullSafe(schulkind.getZusatz()))
                .build();
    }

    private Wettbewerbsergebnis getWettbewerbsergebnis(final Long loesungszettelId) {

        if (loesungszettelId == null) {
            return null;
        }

        LoesungszettelEntity entity = loesungszettelDao.findByPrimaryKey(loesungszettelId);

        if (entity == null) {
            return null;
        }

        return new Wettbewerbsergebnis()
                .kaengurusprung(entity.getKaengurusprung())
                .punkte(PunkteFormatter.formatPunkte(entity.getPunkte(), entity.getSprache()));

    }
}
