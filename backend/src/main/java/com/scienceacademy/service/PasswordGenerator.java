package com.scienceacademy.service;

import java.security.SecureRandom;

/**
 * Generates a temporary password for accounts the admin creates on behalf of a
 * teacher/student/parent. Shown once in the API response; the user should change it on
 * first login (see Phase 1 profile management -> "Change Password").
 */
public final class PasswordGenerator {

    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
    private static final SecureRandom RANDOM = new SecureRandom();

    private PasswordGenerator() {
    }

    public static String generate() {
        StringBuilder sb = new StringBuilder(12);
        for (int i = 0; i < 12; i++) {
            sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }
        return sb.toString();
    }
}
