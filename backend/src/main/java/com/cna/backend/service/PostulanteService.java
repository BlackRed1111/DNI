
package com.cna.backend.service;

import com.cna.backend.entity.Postulante;
import com.cna.backend.repository.PostulanteRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PostulanteService {

    private final PostulanteRepository postulanteRepository;

    public PostulanteService(PostulanteRepository postulanteRepository) {
        this.postulanteRepository = postulanteRepository;
    }

    public List<Postulante> listarTodos() {
        return postulanteRepository.findAll();
    }

    public Optional<Postulante> buscarPorId(Long id) {
        return postulanteRepository.findById(id);
    }

    public Optional<Postulante> buscarPorDni(String dni) {
        return postulanteRepository.findByDni(dni);
    }

    public boolean existeDni(String dni) {
        return postulanteRepository.existsByDni(dni);
    }

    public Postulante guardar(Postulante postulante) {

        if (postulante.getDni() == null ||
            !postulante.getDni().matches("\\d{8}")) {
            throw new IllegalArgumentException(
                "El DNI debe contener exactamente 8 dígitos."
            );
        }

        Optional<Postulante> existente =
                postulanteRepository.findByDni(postulante.getDni());

        if (existente.isPresent() &&
            !existente.get().getId().equals(postulante.getId())) {
            throw new IllegalArgumentException(
                "El DNI ya se encuentra registrado."
            );
        }

        return postulanteRepository.save(postulante);
    }

    // Actualizar datos sin modificar DNI ni fecha de registro
    public Postulante actualizar(Long id, Postulante datos) {

        Postulante existente = postulanteRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Postulante no encontrado.")
                );

        existente.setNombres(datos.getNombres());
        existente.setApellidos(datos.getApellidos());
        existente.setCelular(datos.getCelular());
        existente.setCorreo(datos.getCorreo());
        existente.setColegio(datos.getColegio());

        return postulanteRepository.save(existente);
    }

    public void eliminar(Long id) {
        postulanteRepository.deleteById(id);
    }
}
