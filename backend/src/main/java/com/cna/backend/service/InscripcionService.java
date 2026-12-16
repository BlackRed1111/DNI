
package com.cna.backend.service;

import com.cna.backend.entity.Inscripcion;
import com.cna.backend.entity.Postulante;
import com.cna.backend.entity.ProgramaEstudio;
import com.cna.backend.entity.Convocatoria;

import com.cna.backend.repository.InscripcionRepository;
import com.cna.backend.repository.PostulanteRepository;
import com.cna.backend.repository.ProgramaEstudioRepository;
import com.cna.backend.repository.ConvocatoriaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class InscripcionService {

    private final InscripcionRepository inscripcionRepository;
    private final PostulanteRepository postulanteRepository;
    private final ProgramaEstudioRepository programaRepository;
    private final ConvocatoriaRepository convocatoriaRepository;

    public InscripcionService(
            InscripcionRepository inscripcionRepository,
            PostulanteRepository postulanteRepository,
            ProgramaEstudioRepository programaRepository,
            ConvocatoriaRepository convocatoriaRepository) {

        this.inscripcionRepository = inscripcionRepository;
        this.postulanteRepository = postulanteRepository;
        this.programaRepository = programaRepository;
        this.convocatoriaRepository = convocatoriaRepository;
    }

    public List<Inscripcion> listarTodas() {
        return inscripcionRepository.findAll();
    }

    public Optional<Inscripcion> buscarPorId(Long id) {
        return inscripcionRepository.findById(id);
    }

    public List<Inscripcion> buscarPorConvocatoria(Long convocatoriaId) {
        return inscripcionRepository.findByConvocatoriaId(convocatoriaId);
    }

    public List<Inscripcion> buscarPorEstado(String estado) {
        return inscripcionRepository.findByEstado(estado);
    }

    public List<Inscripcion> buscarPorDni(String dni) {
        return inscripcionRepository.findByPostulanteDni(dni);
    }

    @Transactional
    public Inscripcion guardar(Inscripcion inscripcion) {

        if (inscripcion.getPostulante() == null ||
                inscripcion.getPostulante().getId() == null) {
            throw new IllegalArgumentException(
                    "Debes seleccionar un postulante válido.");
        }

        if (inscripcion.getProgramaEstudio() == null ||
                inscripcion.getProgramaEstudio().getId() == null) {
            throw new IllegalArgumentException(
                    "Debes seleccionar un programa de estudios.");
        }

        if (inscripcion.getConvocatoria() == null ||
                inscripcion.getConvocatoria().getId() == null) {
            throw new IllegalArgumentException(
                    "Debes seleccionar una convocatoria.");
        }

        Postulante postulante = postulanteRepository
                .findById(inscripcion.getPostulante().getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "El postulante no existe."));

        ProgramaEstudio programa = programaRepository
                .findById(inscripcion.getProgramaEstudio().getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "El programa de estudios no existe."));

        if (!Boolean.TRUE.equals(programa.getActivo())) {
            throw new IllegalArgumentException(
                    "El programa de estudios no está activo.");
        }

        Convocatoria convocatoria = convocatoriaRepository
                .findById(inscripcion.getConvocatoria().getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "La convocatoria no existe."));

        LocalDate hoy = LocalDate.now();

        if (!"ACTIVA".equalsIgnoreCase(convocatoria.getEstado()) ||
                convocatoria.getFechaInicio() == null ||
                convocatoria.getFechaFin() == null ||
                hoy.isBefore(convocatoria.getFechaInicio()) ||
                hoy.isAfter(convocatoria.getFechaFin())) {

            throw new IllegalArgumentException(
                    "La convocatoria no está disponible para inscripciones.");
        }

        boolean duplicada = inscripcionRepository
                .existsByPostulanteDniAndConvocatoriaId(
                        postulante.getDni(),
                        convocatoria.getId()
                );

        if (duplicada) {
            throw new IllegalArgumentException(
                    "El postulante ya está inscrito en esta convocatoria.");
        }

        inscripcion.setPostulante(postulante);
        inscripcion.setProgramaEstudio(programa);
        inscripcion.setConvocatoria(convocatoria);
        inscripcion.setEstado("PENDIENTE");

        return inscripcionRepository.save(inscripcion);
    }

    @Transactional
    public Inscripcion actualizarEstado(Long id, String nuevoEstado) {

        if (!"PENDIENTE".equals(nuevoEstado)
                && !"APROBADA".equals(nuevoEstado)
                && !"RECHAZADA".equals(nuevoEstado)) {
            throw new IllegalArgumentException(
                    "Estado de inscripción no válido.");
        }

        Inscripcion inscripcion = inscripcionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Inscripción no encontrada."));

        inscripcion.setEstado(nuevoEstado);

        return inscripcionRepository.save(inscripcion);
    }

    @Transactional
    public void eliminar(Long id) {
        inscripcionRepository.deleteById(id);
    }
}
    