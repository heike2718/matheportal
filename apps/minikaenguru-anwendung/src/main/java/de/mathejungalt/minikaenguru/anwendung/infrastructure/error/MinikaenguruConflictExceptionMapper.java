package de.mathejungalt.minikaenguru.anwendung.infrastructure.error;

import jakarta.annotation.Priority;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

import de.mathejungalt.minikaenguru.anwendung.domain.exception.MinikaenguruConflictException;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.ErrorResponse;

/**
 * MinikaenguruConflictExceptionMapper.
 */
@Provider
@Priority(ExceptionMapperPriorities.APPLICATION)
public class MinikaenguruConflictExceptionMapper implements ExceptionMapper<MinikaenguruConflictException> {

    @Override
    public Response toResponse(final MinikaenguruConflictException exception) {

        final ErrorResponse errorResponse = new ErrorResponse().message(exception.getMessage());

        return Response.status(Status.CONFLICT).entity(errorResponse).build();
    }
}
