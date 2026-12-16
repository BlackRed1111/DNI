
package com.cna.backend.service;

import com.cna.backend.entity.Convocatoria;
import com.cna.backend.repository.ConvocatoriaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class ConvocatoriaService {

    private final ConvocatoriaRepository convocatoriaRepository;

    private static final Set<String> ESTADOS_VALIDOS = Set.of(
            "PROGRAMADA",
            "ACTIVA",
            "FINALIZADA"
    );

    public ConvocatoriaService(
            ConvocatoriaRepository convocatoriaRepository) {
        this.convocatoriaRepository = convocatoriaRepository;
    }

    public List<Convocatoria> listarTodas() {
        return convocatoriaRepository.findAll();
    }

    public Optional<Convocatoria> buscarPorId(Long id) {
        return convocatoriaRepository.findById(id);
    }

    public Optional<Convocatoria> buscarPorNombre(String nombre) {
        return convocatoriaRepository.findByNombreIgnoreCase(nombre);
    }

    public List<Convocatoria> buscarPorEstado(String estado) {
        return convocatoriaRepository.findByEstado(
                estado.toUpperCase().trim()
        );
    }

    public Convocatoria guardar(Convocatoria convocatoria) {

        validarConvocatoria(convocatoria);

        String nombre = convocatoria.getNombre().trim();

        Optional<Convocatoria> existente =
                convocatoriaRepository.findByNombreIgnoreCase(nombre);

        if (existente.isPresent()
                && !existente.get().getId().equals(convocatoria.getId())) {
            throw new IllegalArgumentException(
                    "Ya existe una convocatoria con ese nombre."
            );
        }

        convocatoria.setNombre(nombre);
        convocatoria.setEstado(
                convocatoria.getEstado().toUpperCase().trim()
        );

        return convocatoriaRepository.save(convocatoria);
    }

    private void validarConvocatoria(Convocatoria convocatoria) {

        if (convocatoria == null) {
            throw new IllegalArgumentException(
                    "Los datos de la convocatoria son obligatorios."
            );
        }

        if (convocatoria.getNombre() == null
                || convocatoria.getNombre().isBlank()) {
            throw new IllegalArgumentException(
                    "El nombre de la convocatoria es obligatorio."
            );
        }

        if (convocatoria.getFechaInicio() == null) {
            throw new IllegalArgumentException(
                    "La fecha de inicio es obligatoria."
            );
        }

        if (convocatoria.getFechaFin() == null) {
            throw new IllegalArgumentException(
                    "La fecha de fin es obligatoria."
            );
        }

        if (convocatoria.getFechaFin()
                .isBefore(convocatoria.getFechaInicio())) {
            throw new IllegalArgumentException(
                    "La fecha de fin no puede ser anterior a la fecha de inicio."
            );
        }

        if (convocatoria.getEstado() == null
                || convocatoria.getEstado().isBlank()) {
            convocatoria.setEstado("PROGRAMADA");
        }

        String estado = convocatoria.getEstado().toUpperCase().trim();

        if (!ESTADOS_VALIDOS.contains(estado)) {
            throw new IllegalArgumentException(
                    "Estado inválido. Utiliza PROGRAMADA, ACTIVA o FINALIZADA."
            );
        }
    }

    public void eliminar(Long id) {
        convocatoriaRepository.deleteById(id);
    }
}
