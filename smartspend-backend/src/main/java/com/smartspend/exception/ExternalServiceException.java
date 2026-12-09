package com.smartspend.exception;

/** Thrown when a third-party service (the Claude API) fails. Mapped to HTTP 502. */
public class ExternalServiceException extends RuntimeException {
    public ExternalServiceException(String message) { super(message); }
}
