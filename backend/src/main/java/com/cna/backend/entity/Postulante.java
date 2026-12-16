
    package com.cna.backend.entity;

    import jakarta.persistence.*;
    import jakarta.validation.constraints.*;
    import java.time.LocalDateTime;

    @Entity
    @Table(name = "postulantes")
    public class Postulante {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @NotBlank(message = "El DNI es obligatorio.")
        @Pattern(
            regexp = "\\d{8}",
            message = "El DNI debe contener exactamente 8 dígitos."
        )
        @Column(nullable = false, unique = true, length = 8)
        private String dni;

        @NotBlank(message = "Los nombres son obligatorios.")
        @Size(max = 100, message = "Los nombres no pueden superar 100 caracteres.")
        @Column(nullable = false, length = 100)
        private String nombres;

        @NotBlank(message = "Los apellidos son obligatorios.")
        @Size(max = 100, message = "Los apellidos no pueden superar 100 caracteres.")
        @Column(nullable = false, length = 100)
        private String apellidos;

        @Pattern(
            regexp = "^$|9\\d{8}",
            message = "El celular debe contener 9 dígitos y comenzar con 9."
        )
        @Column(length = 15)
        private String celular;

        @Email(message = "El correo electrónico no tiene un formato válido.")
        @Size(max = 150)
        @Column(length = 150)
        private String correo;

        @Size(max = 150)
        @Column(length = 150)
        private String colegio;

        @NotNull
        @Column(nullable = false)
        private LocalDateTime fechaRegistro = LocalDateTime.now();

        public Postulante() {}

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getDni() {
            return dni;
        }

        public void setDni(String dni) {
            this.dni = dni;
        }

        public String getNombres() {
            return nombres;
        }

        public void setNombres(String nombres) {
            this.nombres = nombres;
        }

        public String getApellidos() {
            return apellidos;
        }

        public void setApellidos(String apellidos) {
            this.apellidos = apellidos;
        }

        public String getCelular() {
            return celular;
        }

        public void setCelular(String celular) {
            this.celular = celular;
        }

        public String getCorreo() {
            return correo;
        }

        public void setCorreo(String correo) {
            this.correo = correo;
        }

        public String getColegio() {
            return colegio;
        }

        public void setColegio(String colegio) {
            this.colegio = colegio;
        }

        public LocalDateTime getFechaRegistro() {
            return fechaRegistro;
        }

        public void setFechaRegistro(LocalDateTime fechaRegistro) {
            this.fechaRegistro = fechaRegistro;
        }
    }
