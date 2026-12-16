
package com.cna.backend.controller;

import com.cna.backend.entity.Inscripcion;
import com.cna.backend.service.InscripcionService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inscripciones")
@CrossOrigin(origins = {"http://localhost:5173", "https://dni-avdwbac7aveuddam.brazilsouth-01.azurewebsites.net"})
public class InscripcionController {

    private final InscripcionService inscripcionService;

    public InscripcionController(InscripcionService inscripcionService) {
        this.inscripcionService = inscripcionService;
    }

    @GetMapping
    public ResponseEntity<List<Inscripcion>> listarTodas() {
        return ResponseEntity.ok(inscripcionService.listarTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Inscripcion> buscarPorId(@PathVariable Long id) {
        return inscripcionService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/dni/{dni}")
    public ResponseEntity<List<Inscripcion>> buscarPorDni(
            @PathVariable String dni) {
        return ResponseEntity.ok(inscripcionService.buscarPorDni(dni));
    }

    @GetMapping("/convocatoria/{id}")
    public ResponseEntity<List<Inscripcion>> buscarPorConvocatoria(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                inscripcionService.buscarPorConvocatoria(id));
    }

    @GetMapping("/estado/{estado}")
    public ResponseEntity<List<Inscripcion>> buscarPorEstado(
            @PathVariable String estado) {
        return ResponseEntity.ok(
                inscripcionService.buscarPorEstado(estado));
    }

    @PostMapping
    public ResponseEntity<Inscripcion> guardar(
            @RequestBody Inscripcion inscripcion) {
        return ResponseEntity.ok(inscripcionService.guardar(inscripcion));
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<Inscripcion> actualizarEstado(
            @PathVariable Long id,
            @RequestBody Map<String, String> datos) {

        String nuevoEstado = datos.get("estado");

        return ResponseEntity.ok(
                inscripcionService.actualizarEstado(id, nuevoEstado));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        inscripcionService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
