
package com.cna.backend.service;

import com.cna.backend.entity.Usuario;
import com.cna.backend.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@Transactional
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    private static final Set<String> ROLES_VALIDOS =
            Set.of("ADMIN", "OPERADOR");

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Optional<Usuario> buscarPorUsername(String username) {
        return usuarioRepository.findByUsername(username);
    }

    public boolean existeUsername(String username) {
        return usuarioRepository.existsByUsername(username);
    }

    public Usuario guardar(Usuario usuario) {

        validarUsername(usuario.getUsername());
        validarRol(usuario.getRol());

        if (usuario.getPassword() == null ||
                usuario.getPassword().isBlank()) {
            throw new IllegalArgumentException(
                    "La contraseña es obligatoria.");
        }

        if (usuario.getPassword().length() < 12) {
            throw new IllegalArgumentException(
                    "La contraseña debe tener al menos 12 caracteres.");
        }

        String username = usuario.getUsername().trim();

        if (existeUsername(username)) {
            throw new IllegalArgumentException(
                    "El nombre de usuario ya está registrado.");
        }

        usuario.setUsername(username);
        usuario.setPassword(
                passwordEncoder.encode(usuario.getPassword()));

        if (usuario.getActivo() == null) {
            usuario.setActivo(true);
        }

        return usuarioRepository.save(usuario);
    }

    public Usuario actualizar(Long id, Usuario datos) {

        Usuario existente = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Usuario no encontrado."));

        validarUsername(datos.getUsername());
        validarRol(datos.getRol());

        String username = datos.getUsername().trim();

        if (!existente.getUsername().equalsIgnoreCase(username)
                && existeUsername(username)) {
            throw new IllegalArgumentException(
                    "El nombre de usuario ya está registrado.");
        }

        boolean eraAdminActivo =
                "ADMIN".equals(existente.getRol())
                && Boolean.TRUE.equals(existente.getActivo());

        boolean seguiraAdminActivo =
                "ADMIN".equals(datos.getRol())
                && Boolean.TRUE.equals(datos.getActivo());

        if (eraAdminActivo && !seguiraAdminActivo) {
            protegerUltimoAdministrador();
        }

        existente.setUsername(username);
        existente.setRol(datos.getRol());
        existente.setActivo(datos.getActivo() != null
                ? datos.getActivo()
                : existente.getActivo());

        if (datos.getPassword() != null &&
                !datos.getPassword().isBlank()) {

            if (datos.getPassword().length() < 12) {
                throw new IllegalArgumentException(
                        "La contraseña debe tener al menos 12 caracteres.");
            }

            existente.setPassword(
                    passwordEncoder.encode(datos.getPassword()));
        }

        return usuarioRepository.save(existente);
    }

    public void eliminar(Long id) {

        Usuario existente = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Usuario no encontrado."));

        if ("ADMIN".equals(existente.getRol())
                && Boolean.TRUE.equals(existente.getActivo())) {
            protegerUltimoAdministrador();
        }

        usuarioRepository.delete(existente);
    }

    private void protegerUltimoAdministrador() {

        long administradoresActivos =
                usuarioRepository.countByRolAndActivo("ADMIN", true);

        if (administradoresActivos <= 1) {
            throw new IllegalArgumentException(
                    "No se puede desactivar, cambiar de rol o eliminar al último administrador activo.");
        }
    }

    private void validarUsername(String username) {

        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException(
                    "El nombre de usuario es obligatorio.");
        }

        if (username.trim().length() < 3 ||
                username.trim().length() > 100) {
            throw new IllegalArgumentException(
                    "El usuario debe tener entre 3 y 100 caracteres.");
        }

        if (!username.trim().matches("[a-zA-Z0-9._-]+")) {
            throw new IllegalArgumentException(
                    "El usuario solo puede contener letras, números, puntos, guiones y guiones bajos.");
        }
    }

    private void validarRol(String rol) {

        if (rol == null || !ROLES_VALIDOS.contains(rol.trim().toUpperCase())) {
            throw new IllegalArgumentException(
                    "El rol debe ser ADMIN u OPERADOR.");
        }
    }
}
