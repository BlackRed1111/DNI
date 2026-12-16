
package com.cna.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(
    origins = {"http://localhost:5173", "https://dni-avdwbac7aveuddam.brazilsouth-01.azurewebsites.net"},
    allowCredentials = "true"
)
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(
            AuthenticationManager authenticationManager,
            SecurityContextRepository securityContextRepository) {

        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest datos,
            HttpServletRequest request,
            HttpServletResponse response) {

        try {
            Authentication autenticacion =
                    authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                            datos.username(),
                            datos.password()
                        )
                    );

            SecurityContext contexto =
                    SecurityContextHolder.createEmptyContext();

            contexto.setAuthentication(autenticacion);
            SecurityContextHolder.setContext(contexto);

            securityContextRepository.saveContext(
                    contexto,
                    request,
                    response
            );

            return ResponseEntity.ok(Map.of(
                "mensaje", "Inicio de sesión correcto.",
                "username", autenticacion.getName(),
                "rol", autenticacion.getAuthorities()
                        .iterator()
                        .next()
                        .getAuthority()
            ));

        } catch (Exception error) {
            SecurityContextHolder.clearContext();

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                        "mensaje",
                        "Usuario o contraseña incorrectos."
                    ));
        }
    }

    @GetMapping("/sesion")
    public ResponseEntity<?> comprobarSesion(
            Authentication autenticacion) {

        if (autenticacion == null
                || !autenticacion.isAuthenticated()) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "No hay una sesión activa."));
        }

        return ResponseEntity.ok(Map.of(
            "username", autenticacion.getName(),
            "rol", autenticacion.getAuthorities()
                    .iterator()
                    .next()
                    .getAuthority()
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            Authentication autenticacion,
            HttpServletRequest request,
            HttpServletResponse response) {

        new SecurityContextLogoutHandler().logout(
                request,
                response,
                autenticacion
        );

        return ResponseEntity.ok(Map.of(
            "mensaje", "Sesión cerrada correctamente."
        ));
    }

    public record LoginRequest(
        String username,
        String password
    ) {}
}
