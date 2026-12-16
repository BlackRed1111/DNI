
package com.cna.backend.controller;

import com.cna.backend.entity.Postulante;
import com.cna.backend.service.PostulanteService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/postulantes")
@CrossOrigin(origins = {"http://localhost:5173", "https://dni-avdwbac7aveuddam.brazilsouth-01.azurewebsites.net"})
public class PostulanteController {

    private final PostulanteService postulanteService;

    public PostulanteController(PostulanteService postulanteService) {
        this.postulanteService = postulanteService;
    }

    @GetMapping
    public ResponseEntity<List<Postulante>> listarTodos() {
        return ResponseEntity.ok(postulanteService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Postulante> buscarPorId(@PathVariable Long id) {
        return postulanteService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/dni/{dni}")
    public ResponseEntity<Postulante> buscarPorDni(@PathVariable String dni) {
        return postulanteService.buscarPorDni(dni)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Postulante> registrar(
            @Valid @RequestBody Postulante postulante) {

        return ResponseEntity.status(201)
                .body(postulanteService.guardar(postulante));
    }

    @PutMapping("/{id}")
public ResponseEntity<Postulante> actualizar(
        @PathVariable Long id,
        @Valid @RequestBody Postulante postulante) {

    if (postulanteService.buscarPorId(id).isEmpty()) {
        return ResponseEntity.notFound().build();
    }

    return ResponseEntity.ok(
            postulanteService.actualizar(id, postulante)
    );
}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (postulanteService.buscarPorId(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        postulanteService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
