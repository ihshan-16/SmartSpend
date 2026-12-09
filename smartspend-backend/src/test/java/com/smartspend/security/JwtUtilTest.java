package com.smartspend.security;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String SECRET = "unit-test-secret-that-is-at-least-32-bytes-long";

    @Test
    void tokenRoundTripReturnsSameEmail() {
        JwtUtil jwt = new JwtUtil(SECRET, 60_000);
        String token = jwt.generateToken("asha@example.com");
        assertEquals("asha@example.com", jwt.extractEmail(token));
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtUtil jwt = new JwtUtil(SECRET, 60_000);
        String token = jwt.generateToken("asha@example.com") + "x";
        assertThrows(JwtException.class, () -> jwt.extractEmail(token));
    }

    @Test
    void expiredTokenIsRejected() {
        JwtUtil jwt = new JwtUtil(SECRET, -1000); // already expired
        String token = jwt.generateToken("asha@example.com");
        assertThrows(JwtException.class, () -> jwt.extractEmail(token));
    }
}
