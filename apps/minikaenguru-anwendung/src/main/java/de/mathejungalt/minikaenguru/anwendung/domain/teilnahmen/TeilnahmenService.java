package de.mathejungalt.minikaenguru.anwendung.domain.teilnahmen;

import java.util.List;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import de.mathejungalt.minikaenguru.anwendung.domain.generated.TeilnahmeReferenz;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerb;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerb.WettbewerbService;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.TeilnahmeDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.TeilnahmeEntity;

/**
 * TeilnahmenService.
 */
@ApplicationScoped
public class TeilnahmenService {

    @Inject
    WettbewerbService wettbewerbService;

    @Inject
    TeilnahmeDao teilnahmeDao;

    /**
     * Läd die Teilnahmereferenzen. Muss nicht per KuerzelZugriff abgesichert werden, da es nur von bereits
     * abgesicherten Methoden aufgerufen wird.
     *
     * @param teilnahmekuerzel String
     * @return List
     */
    public List<TeilnahmeReferenz> getTeilnahmeReferenzen(final String teilnahmekuerzel) {
        return teilnahmeDao.loadTeilnahmereferenzen(teilnahmekuerzel);
    }

    /**
     * Sucht die JPA-Entity der aktuellen Teilnahme mit dem gegebenen kuerzel.
     *
     * @param teilnahmekuerzel String
     * @return TeilnahmeEntity oder null
     */
    public TeilnahmeEntity findTeilnahmeEntityForTeilnahmekuerzelAktuellesWettbewerbsjahr(
            final String teilnahmekuerzel) {

        final Wettbewerb aktuellerWettbewerb = wettbewerbService.loadAktuellenWettbewerb();

        return teilnahmeDao.findTeilnahmeByUniqueKey(teilnahmekuerzel, aktuellerWettbewerb.getJahr());

    }
}
