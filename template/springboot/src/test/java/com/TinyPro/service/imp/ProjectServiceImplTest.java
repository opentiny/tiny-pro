package com.TinyPro.service.imp;

import com.TinyPro.entity.po.Project;
import com.TinyPro.exception.BusinessException;
import com.TinyPro.jpa.ProjectRepository;
import com.TinyPro.jpa.ProjectStageRepository;
import com.TinyPro.jpa.ProjectVersionRepository;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProjectServiceImplTest {

    @Mock
    private ProjectRepository projectRepository;
    @Mock
    private ProjectVersionRepository projectVersionRepository;
    @Mock
    private ProjectStageRepository projectStageRepository;

    private ProjectServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new ProjectServiceImpl(
                projectRepository,
                projectVersionRepository,
                projectStageRepository);
    }

    @Test
    void mapsProjectCodeUniqueViolationToConflict() {
        DataIntegrityViolationException exception = dataIntegrityViolation(
                "Duplicate entry 'P-001' for key 'uk_project_code'",
                "uk_project_code");
        when(projectRepository.saveAndFlush(any(Project.class))).thenThrow(exception);

        BusinessException result = assertThrows(
                BusinessException.class,
                () -> service.createProject(createRequest("P-001", "100.00")));

        assertEquals("project.codeExists", result.getErrorCode());
        assertEquals(HttpStatus.CONFLICT, result.getHttpStatus());
        assertEquals("P-001", result.getArgs());
    }

    @Test
    void preservesNonProjectCodeIntegrityViolation() {
        DataIntegrityViolationException exception = dataIntegrityViolation(
                "Numeric value out of range for column 'budget'",
                "project_budget_check");
        when(projectRepository.saveAndFlush(any(Project.class))).thenThrow(exception);

        DataIntegrityViolationException result = assertThrows(
                DataIntegrityViolationException.class,
                () -> service.createProject(createRequest("P-001", "1000000000000.00")));

        assertSame(exception, result);
    }

    @Test
    void preservesNonProjectCodeViolationDuringUpdate() {
        Project project = new Project();
        project.setId(7L);
        project.setProjectName("Existing");
        project.setProjectCode("P-001");
        project.setOwner("Owner");

        DataIntegrityViolationException exception = dataIntegrityViolation(
                "Column 'owner' cannot be null",
                "project_owner_not_null");
        when(projectRepository.findById(7L)).thenReturn(Optional.of(project));
        when(projectRepository.saveAndFlush(any(Project.class))).thenThrow(exception);

        DataIntegrityViolationException result = assertThrows(
                DataIntegrityViolationException.class,
                () -> service.updateProject(new com.TinyPro.entity.dto.ProjectCreateRequest() {{
                    setData(Map.of(
                            "id", 7L,
                            "owner", "Owner",
                            "budget", "1000000000000.00"));
                }}));

        assertSame(exception, result);
    }

    private DataIntegrityViolationException dataIntegrityViolation(
            String message, String constraintName) {
        ConstraintViolationException hibernateException =
                new ConstraintViolationException(message, new SQLException(message), constraintName);
        return new DataIntegrityViolationException(message, hibernateException);
    }

    private com.TinyPro.entity.dto.ProjectCreateRequest createRequest(
            String projectCode, String budget) {
        com.TinyPro.entity.dto.ProjectCreateRequest request =
                new com.TinyPro.entity.dto.ProjectCreateRequest();
        request.setData(Map.of(
                "projectName", "Test project",
                "projectCode", projectCode,
                "owner", "Owner",
                "budget", new BigDecimal(budget)));
        return request;
    }
}
