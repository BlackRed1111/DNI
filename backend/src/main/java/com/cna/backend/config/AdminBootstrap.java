
package com.cna.backend.config;

import com.cna.backend.entity.Usuario;
import com.cna.backend.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminBootstrap {

    @Bean
    CommandLineRunner crearAdministradorInicial(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            String username = System.getenv("CNA_ADMIN_USER");
            String password = System.getenv("CNA_ADMIN_PASSWORD");

            System.out.println("DEBUG usuario recibido: " + (username != null));
System.out.println("DEBUG contraseña recibida: " + (password != null));

            if (username == null || username.isBlank()
                    || password == null || password.length() < 12) {
                System.out.println(
                    "Administrador inicial no configurado. No se creó ninguna cuenta."
                );
                return;
            }

            if (usuarioRepository.existsByUsername(username)) {
                System.out.println("La cuenta administrativa ya existe.");
                return;
            }

            Usuario admin = new Usuario();
            admin.setUsername(username);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setRol("ADMIN");
            admin.setActivo(true);

            usuarioRepository.save(admin);

            System.out.println("Administrador inicial creado correctamente.");
        };
    }
}
