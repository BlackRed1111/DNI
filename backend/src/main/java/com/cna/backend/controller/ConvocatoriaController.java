
package com.cna.backend.controller;

import com.cna.backend.entity.Convocatoria;
import com.cna.backend.service.ConvocatoriaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/convocatorias")
@CrossOrigin(origins = {"http://localhost:5173", "https://dni-avdwbac7aveuddam.brazilsouth-01.azurewebsites.net"})
public class ConvocatoriaController {

    private final ConvocatoriaService convocatoriaService;

    public ConvocatoriaController(ConvocatoriaService convocatoriaService) {
        this.convocatoriaService = convocatoriaService;
    }

    @GetMapping
    public ResponseEntity<List<Convocatoria>> listarTodas() {
        return ResponseEntity.ok(convocatoriaService.listarTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Convocatoria> buscarPorId(@PathVariable Long id) {
        return convocatoriaService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/estado/{estado}")
    public ResponseEntity<List<Convocatoria>> buscarPorEstado(
            @PathVariable String estado) {
        return ResponseEntity.ok(
                convocatoriaService.buscarPorEstado(estado)
        );
    }

    @PostMapping
    public ResponseEntity<Convocatoria> registrar(
            @RequestBody Convocatoria convocatoria) {
        return ResponseEntity.ok(convocatoriaService.guardar(convocatoria));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Convocatoria> actualizar(
            @PathVariable Long id,
            @RequestBody Convocatoria convocatoria) {

        return convocatoriaService.buscarPorId(id)
                .map(existente -> {
                    convocatoria.setId(id);
                    return ResponseEntity.ok(
                            convocatoriaService.guardar(convocatoria)
                    );
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (convocatoriaService.buscarPorId(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        convocatoriaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
