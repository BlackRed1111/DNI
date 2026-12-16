
    package com.cna.backend.repository;

    import com.cna.backend.entity.Postulante;
    import org.springframework.data.jpa.repository.JpaRepository;
    import org.springframework.stereotype.Repository;

    import java.util.Optional;
    import java.util.List;

    @Repository
    public interface PostulanteRepository extends JpaRepository<Postulante, Long> {

        Optional<Postulante> findByDni(String dni);

        boolean existsByDni(String dni);

        List<Postulante> findByNombresContainingIgnoreCaseOrApellidosContainingIgnoreCase(
            String nombres, String apellidos
        );
    }
