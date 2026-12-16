
package com.cna.backend.repository;

import com.cna.backend.entity.Convocatoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConvocatoriaRepository extends JpaRepository<Convocatoria, Long> {

    Optional<Convocatoria> findByNombreIgnoreCase(String nombre);

    List<Convocatoria> findByEstado(String estado);

    boolean existsByNombreIgnoreCase(String nombre);
}
