package com.cherrycake.admin.service;

import com.cherrycake.admin.dto.AdminDtos.UserRoleRequest;
import com.cherrycake.admin.dto.AdminDtos.UserRoleResponse;
import com.cherrycake.auth.model.Role;
import com.cherrycake.auth.service.AuthService;
import com.cherrycake.common.exception.BadRequestException;
import com.cherrycake.common.exception.ConflictException;
import com.cherrycake.common.exception.NotFoundException;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Admin RBAC user-role management: listing assigned roles, granting roles, and revoking access.
@Service
@Transactional
public class AdminUserRoleService
{
    private final JdbcTemplate jdbc;
    private final AuthService authService;

    public AdminUserRoleService(JdbcTemplate jdbc, AuthService authService)
    {
        this.jdbc = jdbc;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public List<UserRoleResponse> getUserRoles()
    {
        return jdbc.query
        (
            "SELECT email, role, granted_by, granted_at FROM user_roles ORDER BY role, email",
            (rs, i) ->
            {
                Timestamp grantedAt = rs.getTimestamp("granted_at");
                return new UserRoleResponse
                (
                    rs.getString("email"),
                    Role.valueOf(rs.getString("role")),
                    rs.getString("granted_by"),
                    grantedAt == null ? null : grantedAt.toLocalDateTime(),
                    authService.isBootstrapAdmin(rs.getString("email"))
                );
            }
        );
    }

    public UserRoleResponse setUserRole(UserRoleRequest request, String grantedBy)
    {
        String email = AuthService.normalize(request.email());
        if (request.role() == Role.CUSTOMER)
            throw new BadRequestException("CUSTOMER is the default; delete the role instead of assigning it");
        if (authService.isBootstrapAdmin(email) && request.role() != Role.ADMIN)
            throw new ConflictException(email + " is a bootstrap administrator (ADMIN_EMAILS); its role cannot be lowered here");
        LocalDateTime now = LocalDateTime.now();
        int updated = jdbc.update
        (
            "UPDATE user_roles SET role = ?, granted_by = ?, granted_at = ? WHERE email = ?",
            request.role().name(),
            grantedBy,
            now,
            email
        );
        if (updated == 0)
        {
            jdbc.update
            (
                "INSERT INTO user_roles (email, role, granted_by, granted_at) VALUES (?, ?, ?, ?)",
                email,
                request.role().name(),
                grantedBy,
                now
            );
        }
        return new UserRoleResponse
        (
            email,
            request.role(),
            grantedBy,
            now,
            authService.isBootstrapAdmin(email)
        );
    }

    public void deleteUserRole(String rawEmail, String requestedBy)
    {
        String email = AuthService.normalize(rawEmail);
        if (email.equals(AuthService.normalize(requestedBy)))
            throw new ConflictException("You cannot remove your own role");
        if (authService.isBootstrapAdmin(email))
            throw new ConflictException(email + " is a bootstrap administrator (ADMIN_EMAILS); remove it from the environment instead");
        if (jdbc.update("DELETE FROM user_roles WHERE email = ?", email) == 0)
            throw new NotFoundException("No role is assigned to " + email);
    }
}