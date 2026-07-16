package com.scienceacademy.dto;

import java.time.Instant;

public record QrSessionResponse(String token, Instant expiresAt) {
}
