
package com.cna.backend.controller;

import com.cna.backend.service.ConsultaDniService;
import tools.jackson.databind.JsonNode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/consulta-dni")
public class ConsultaDniController {

    private final ConsultaDniService consultaDniService;

    public ConsultaDniController(ConsultaDniService consultaDniService) {
        this.consultaDniService = consultaDniService;
    }

    @GetMapping("/{dni}")
    public ResponseEntity<JsonNode> consultarDni(
            @PathVariable String dni) {

        JsonNode respuesta = consultaDniService.consultar(dni);

        return ResponseEntity.ok(respuesta);
    }
}
