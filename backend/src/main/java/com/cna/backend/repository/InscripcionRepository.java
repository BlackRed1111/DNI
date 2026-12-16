
package com.cna.backend.repository;

import com.cna.backend.entity.Inscripcion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InscripcionRepository extends JpaRepository<Inscripcion, Long> {

    boolean existsByPostulanteDniAndConvocatoriaId(
        String dni, Long convocatoriaId
    );

    List<Inscripcion> findByConvocatoriaId(Long convocatoriaId);

    List<Inscripcion> findByEstado(String estado);

    List<Inscripcion> findByPostulanteDni(String dni);
}
