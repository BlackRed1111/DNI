
package com.cna.backend.service;

import com.cna.backend.entity.ProgramaEstudio;
import com.cna.backend.repository.ProgramaEstudioRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProgramaEstudioService {

    private final ProgramaEstudioRepository programaRepository;

    public ProgramaEstudioService(
            ProgramaEstudioRepository programaRepository) {
        this.programaRepository = programaRepository;
    }

    public List<ProgramaEstudio> listarTodos() {
        return programaRepository.findAll();
    }

    public List<ProgramaEstudio> listarActivos() {
        return programaRepository.findByActivoTrue();
    }

    public Optional<ProgramaEstudio> buscarPorId(Long id) {
        return programaRepository.findById(id);
    }

    public Optional<ProgramaEstudio> buscarPorNombre(String nombre) {
        return programaRepository.findByNombreIgnoreCase(nombre);
    }

    public ProgramaEstudio guardar(ProgramaEstudio programa) {

        validarNombre(programa.getNombre());

        String nombre = programa.getNombre().trim();

        if (buscarPorNombre(nombre).isPresent()) {
            throw new IllegalArgumentException(
                    "Ya existe un programa con ese nombre.");
        }

        programa.setNombre(nombre);

        if (programa.getActivo() == null) {
            programa.setActivo(true);
        }

        return programaRepository.save(programa);
    }

    public ProgramaEstudio actualizar(Long id, ProgramaEstudio datos) {

        ProgramaEstudio existente = programaRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Programa no encontrado."));

        validarNombre(datos.getNombre());

        String nombre = datos.getNombre().trim();

        Optional<ProgramaEstudio> duplicado = buscarPorNombre(nombre);

        if (duplicado.isPresent()
                && !duplicado.get().getId().equals(id)) {
            throw new IllegalArgumentException(
                    "Ya existe otro programa con ese nombre.");
        }

        existente.setNombre(nombre);
        existente.setDescripcion(datos.getDescripcion());

        if (datos.getActivo() != null) {
            existente.setActivo(datos.getActivo());
        }

        return programaRepository.save(existente);
    }

    private void validarNombre(String nombre) {

        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException(
                    "El nombre del programa es obligatorio.");
        }

        if (nombre.trim().length() > 150) {
            throw new IllegalArgumentException(
                    "El nombre no puede superar los 150 caracteres.");
        }
    }

    public void eliminar(Long id) {
        programaRepository.deleteById(id);
    }
}
