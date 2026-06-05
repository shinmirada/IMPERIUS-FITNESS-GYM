package com.imperius.gym.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "El nombre es requerido")
    @Size(min = 2, max = 100)
    private String name;

    @NotBlank(message = "El apellido es requerido")
    @Size(min = 2, max = 100)
    private String lastName;

    @NotBlank(message = "El tipo de documento es requerido")
    private String documentType;

    @NotBlank(message = "El número de documento es requerido")
    @Size(min = 5, max = 50)
    private String documentNumber;

    @NotBlank(message = "El email es requerido")
    @Email(message = "Email inválido")
    private String email;

    @NotBlank(message = "La contraseña es requerida")
    @Size(min = 6, max = 100, message = "La contraseña debe tener entre 6 y 100 caracteres")
    private String password;

    private String securityQuestion;
    private String securityAnswer;
}
