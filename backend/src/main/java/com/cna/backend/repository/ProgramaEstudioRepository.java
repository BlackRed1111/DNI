
package com.cna.backend.repository;

import com.cna.backend.entity.ProgramaEstudio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProgramaEstudioRepository extends JpaRepository<ProgramaEstudio, Long> {

    Optional<ProgramaEstudio> findByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCase(String nombre);

    List<ProgramaEstudio> findByActivoTrue();

}
