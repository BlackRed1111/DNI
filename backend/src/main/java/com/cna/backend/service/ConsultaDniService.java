
package com.cna.backend.service;

import tools.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ConsultaDniService {

    private final RestClient restClient;
    private final String token;

    public ConsultaDniService(
            RestClient.Builder builder,
            @Value("${apisperu.base-url}") String baseUrl,
            @Value("${apisperu.token}") String token) {

        this.restClient = builder
                .baseUrl(baseUrl)
                .build();

        this.token = token;
    }

    public JsonNode consultar(String dni) {

        if (dni == null || !dni.matches("\\d{8}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El DNI debe contener exactamente 8 dígitos."
            );
        }

        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "El servicio de consulta DNI no está configurado."
            );
        }

        try {
            JsonNode respuesta = restClient.get()
                    .uri("/api/v1/dni/{dni}", dni)
                    .header(
                            HttpHeaders.AUTHORIZATION,
                            "Bearer " + token
                    )
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(JsonNode.class);

            if (respuesta == null || respuesta.isNull()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "APISPERU no devolvió información."
                );
            }

            return respuesta;

        } catch (RestClientResponseException e) {

            if (e.getStatusCode().value() == 404) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No se encontraron datos para ese DNI."
                );
            }

            if (e.getStatusCode().value() == 429) {
                throw new ResponseStatusException(
                        HttpStatus.SERVICE_UNAVAILABLE,
                        "Se alcanzó el límite de consultas."
                );
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "No fue posible realizar la consulta en APISPERU."
            );

        } catch (ResourceAccessException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "No se pudo conectar con APISPERU."
            );
        }
    }
}
