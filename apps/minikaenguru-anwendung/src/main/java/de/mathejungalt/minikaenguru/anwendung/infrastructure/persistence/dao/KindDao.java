package de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao;

import java.util.List;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;

import io.quarkus.hibernate.orm.PersistenceUnit;

import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.KindEntity;

/**
 * KindDao.
 */
@ApplicationScoped
public class KindDao {

    @Inject
    @PersistenceUnit("minikaenguru")
    EntityManager entityManager;

    /**
     * Constructor.
     *
     * @return KindDao
     */
    public KindDao() {
        super();
    }

    /**
     * Gibt das Kind mit der gegebenen uuid zurück.
     *
     * @param uuid String
     * @return KindEntity oder null
     */
    public KindEntity findKindByPrimaryKey(final String uuid) {
        return this.entityManager.find(KindEntity.class, uuid);
    }

    /**
     * Sucht die Kinder mit der gegebenen klasseUuid.
     *
     * @param klasseUuid String
     * @return List
     */
    public List<KindEntity> findKinderByKlasseId(final String klasseId) {

        return this.entityManager
                .createNamedQuery(KindEntity.FIND_KINDER_BY_KLASSE_ID, KindEntity.class)
                .setParameter("klasseId", klasseId)
                .getResultList();

    }

    /**
     * Speichert ein neues Kind.
     *
     * @param kindEntity KindEntity
     * @return KindEntity
     */
    @Transactional
    public void insertKind(final KindEntity kindEntity) {
        this.entityManager.persist(kindEntity);
    }

    /**
     * Ändert das Kind.
     *
     * @param kindEntity KindEntity
     * @return KindEntity
     */
    @Transactional
    public void updateKind(final KindEntity kindEntity) {
        this.entityManager.merge(kindEntity);
    }

    /**
     * Löscht die Entity.
     *
     * @param entity KindEntity
     */
    @Transactional
    public void deleteKind(final KindEntity entity) {
        this.entityManager.remove(entity);
    }
}
