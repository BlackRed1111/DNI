
package com.cna.backend.controller;

import com.cna.backend.entity.Usuario;
import com.cna.backend.service.UsuarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(
    origins = {"http://localhost:5173", "https://dni-avdwbac7aveuddam.brazilsouth-01.azurewebsites.net"},
    allowCredentials = "true"
)
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public ResponseEntity<List<Usuario>> listarTodos() {
        return ResponseEntity.ok(usuarioService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        return usuarioService.buscarPorId(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> registrar(@RequestBody Usuario usuario) {
        try {
            return ResponseEntity.ok(usuarioService.guardar(usuario));
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", error.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody Usuario usuario) {

        try {
            return ResponseEntity.ok(
                    usuarioService.actualizar(id, usuario)
            );
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", error.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            usuarioService.eliminar(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", error.getMessage()));
        }
    }
}
