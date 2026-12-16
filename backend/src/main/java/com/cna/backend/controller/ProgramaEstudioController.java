
package com.cna.backend.controller;

import com.cna.backend.entity.ProgramaEstudio;
import com.cna.backend.service.ProgramaEstudioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/programas")
@CrossOrigin(
    origins = {"http://localhost:5173", "https://dni-avdwbac7aveuddam.brazilsouth-01.azurewebsites.net"},
    allowCredentials = "true"
)
public class ProgramaEstudioController {

    private final ProgramaEstudioService programaService;

    public ProgramaEstudioController(
            ProgramaEstudioService programaService) {
        this.programaService = programaService;
    }

    @GetMapping
    public ResponseEntity<List<ProgramaEstudio>> listarTodos() {
        return ResponseEntity.ok(programaService.listarTodos());
    }

    @GetMapping("/activos")
    public ResponseEntity<List<ProgramaEstudio>> listarActivos() {
        return ResponseEntity.ok(programaService.listarActivos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        return programaService.buscarPorId(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> registrar(
            @RequestBody ProgramaEstudio programa) {
        try {
            return ResponseEntity.ok(
                    programaService.guardar(programa));
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", error.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody ProgramaEstudio programa) {
        try {
            return ResponseEntity.ok(
                    programaService.actualizar(id, programa));
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", error.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (programaService.buscarPorId(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        programaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
