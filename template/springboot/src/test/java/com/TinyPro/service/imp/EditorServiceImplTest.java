package com.TinyPro.service.imp;

import com.TinyPro.entity.dto.CollaborationDocumentDto;
import com.TinyPro.entity.dto.EditorDocumentDto;
import com.TinyPro.entity.dto.EditorUpdateRequest;
import com.TinyPro.entity.po.Editor;
import com.TinyPro.entity.po.EditorMember;
import com.TinyPro.entity.po.User;
import com.TinyPro.entity.vo.CollaborationEditorVo;
import com.TinyPro.entity.vo.EditorVo;
import com.TinyPro.jpa.EditorMemberRepository;
import com.TinyPro.jpa.EditorRepository;
import com.TinyPro.jpa.IUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EditorServiceImplTest {

    @Mock
    private EditorRepository editorRepository;
    @Mock
    private EditorMemberRepository editorMemberRepository;
    @Mock
    private IUserRepository userRepository;

    private EditorServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new EditorServiceImpl(editorRepository, editorMemberRepository, userRepository);
    }

    @Test
    void clearsExistingMembersWhenPatchContainsAnEmptyMemberList() {
        Editor editor = new Editor();
        editor.setId(7L);
        when(editorRepository.findById(7L)).thenReturn(Optional.of(editor));

        EditorUpdateRequest request = new EditorUpdateRequest();
        request.setId(7L);
        EditorUpdateRequest.Patch patch = new EditorUpdateRequest.Patch();
        patch.setMembers(List.of());
        request.setPatch(patch);

        assertTrue(service.updateDocument(request));

        verify(editorMemberRepository).deleteAllByEditorId(7L);
        verify(editorMemberRepository, never()).saveAll(any());
    }

    @Test
    void mapsDocumentsToEditorViewsInRepositoryOrder() {
        Editor editor = editor(1L, "Guide", "Body", "Engineering");
        when(editorRepository.findAllByOrderByTimeDescIdDesc()).thenReturn(List.of(editor));

        EditorVo result = service.getDocuments().getBody().get(0);

        assertEquals(1L, result.getId());
        assertEquals("Guide", result.getName());
        assertEquals("Body", result.getContent());
        assertEquals("Engineering", result.getDepartment());
    }

    @Test
    void returnsEmptyCollaborationDocumentsWhenNoEditorsExist() {
        when(editorRepository.findAllByOrderByTimeDescIdDesc()).thenReturn(List.of());

        assertTrue(service.getCollaborationDocuments().getBody().isEmpty());
        verify(editorMemberRepository, never()).findAllByEditorIdInOrderByEditorIdAscIdAsc(anyList());
        verify(userRepository, never()).findAllByIdIn(anyList());
    }

    @Test
    void assemblesCollaborationDocumentsWithKnownMemberNamesOnly() {
        Editor first = editor(1L, "Shared guide", "Body", "Engineering");
        Editor second = editor(2L, "Empty guide", "Body", "Engineering");
        EditorMember firstMember = member(1L, 10);
        EditorMember secondMember = member(1L, 20);
        EditorMember unknownMember = member(2L, 99);
        User alice = user(10, "Alice");
        User bob = user(20, "Bob");

        when(editorRepository.findAllByOrderByTimeDescIdDesc()).thenReturn(List.of(first, second));
        when(editorMemberRepository.findAllByEditorIdInOrderByEditorIdAscIdAsc(List.of(1L, 2L)))
                .thenReturn(List.of(firstMember, secondMember, unknownMember));
        when(userRepository.findAllByIdIn(List.of(10, 20, 99))).thenReturn(List.of(alice, bob));

        List<CollaborationEditorVo> result = service.getCollaborationDocuments().getBody();

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).getId());
        assertEquals(List.of("Alice", "Bob"), result.get(0).getMembers());
    }

    @Test
    void createsDocumentWithExplicitDepartment() {
        EditorDocumentDto dto = new EditorDocumentDto();
        dto.setName("Guide");
        dto.setContent("Body");
        dto.setDepartment("Engineering");
        when(editorRepository.save(any(Editor.class))).thenAnswer(invocation -> invocation.getArgument(0));

        EditorVo result = service.postDocument(dto);

        assertEquals("Guide", result.getName());
        assertEquals("Body", result.getContent());
        assertEquals("Engineering", result.getDepartment());
        verify(editorRepository).save(any(Editor.class));
    }

    @Test
    void createsDocumentWithDefaultDepartmentWhenDepartmentIsBlank() {
        EditorDocumentDto dto = new EditorDocumentDto();
        dto.setName("Guide");
        dto.setContent("Body");
        dto.setDepartment(" ");
        when(editorRepository.save(any(Editor.class))).thenAnswer(invocation -> invocation.getArgument(0));

        EditorVo result = service.postDocument(dto);

        assertNotNull(result.getDepartment());
        assertFalse(result.getDepartment().isBlank());
    }

    @Test
    void rejectsCollaborationDocumentWithoutName() {
        CollaborationDocumentDto dto = new CollaborationDocumentDto();
        dto.setName(" ");

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.postCollaborationDocument(dto)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verify(editorRepository, never()).saveAndFlush(any(Editor.class));
    }

    @Test
    void rejectsCollaborationDocumentWhenAnyMemberDoesNotExist() {
        CollaborationDocumentDto dto = collaborationDto("Shared guide", List.of("Alice", "Missing"));
        when(userRepository.findAllByNameIn(List.of("Alice", "Missing")))
                .thenReturn(List.of(user(10, "Alice")));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.postCollaborationDocument(dto)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verify(editorRepository, never()).saveAndFlush(any(Editor.class));
    }

    @Test
    void createsCollaborationDocumentWithTrimmedDistinctMembers() {
        CollaborationDocumentDto dto = collaborationDto(
                "Shared guide",
                List.of(" Alice ", "Alice", "Bob")
        );
        User alice = user(10, "Alice");
        User bob = user(20, "Bob");
        Editor savedEditor = editor(7L, "Shared guide", "Body", "未分类");
        when(userRepository.findAllByNameIn(List.of("Alice", "Bob"))).thenReturn(List.of(alice, bob));
        when(editorRepository.saveAndFlush(any(Editor.class))).thenReturn(savedEditor);

        CollaborationEditorVo result = service.postCollaborationDocument(dto);

        assertEquals(7L, result.getId());
        assertEquals(2, result.getMembers().size());
        assertTrue(result.getMembers().containsAll(List.of("Alice", "Bob")));
        verify(editorMemberRepository).saveAll(anyList());
    }

    @Test
    void updateDocumentChangesFieldsAndAddsOnlyMissingMembers() {
        Editor editor = editor(7L, "Old", "Old body", "Old department");
        LocalDateTime updatedTime = LocalDateTime.of(2026, 11, 29, 10, 30);
        User alice = user(10, "Alice");
        User bob = user(20, "Bob");
        EditorUpdateRequest request = updateRequest(
                7L,
                "New",
                "New body",
                "New department",
                updatedTime,
                List.of("Alice", "Bob")
        );
        when(editorRepository.findById(7L)).thenReturn(Optional.of(editor));
        when(userRepository.findAllByNameIn(List.of("Alice", "Bob"))).thenReturn(List.of(alice, bob));
        when(editorMemberRepository.existsByEditorIdAndUserId(7L, 10)).thenReturn(true);
        when(editorMemberRepository.existsByEditorIdAndUserId(7L, 20)).thenReturn(false);

        assertTrue(service.updateDocument(request));

        assertEquals("New", editor.getName());
        assertEquals("New body", editor.getContent());
        assertEquals("New department", editor.getDepartment());
        assertEquals(updatedTime, editor.getTime());
        verify(editorRepository).save(editor);
        verify(editorMemberRepository).saveAll(anyList());
        verify(editorMemberRepository, never()).deleteAllByEditorId(7L);
    }

    @Test
    void updateDocumentKeepsMembersWhenMemberPatchIsNull() {
        Editor editor = editor(7L, "Old", "Body", "Engineering");
        EditorUpdateRequest request = updateRequest(
                7L,
                "New",
                null,
                null,
                null,
                null
        );
        when(editorRepository.findById(7L)).thenReturn(Optional.of(editor));

        assertTrue(service.updateDocument(request));

        assertEquals("New", editor.getName());
        verify(editorRepository).save(editor);
        verify(userRepository, never()).findAllByNameIn(anyList());
        verify(editorMemberRepository, never()).saveAll(anyList());
        verify(editorMemberRepository, never()).deleteAllByEditorId(7L);
    }

    @Test
    void updateDocumentReturnsFalseForInvalidRequestOrUnknownMember() {
        assertFalse(service.updateDocument(null));

        EditorUpdateRequest missingPatch = new EditorUpdateRequest();
        missingPatch.setId(7L);
        assertFalse(service.updateDocument(missingPatch));

        Editor editor = editor(7L, "Old", "Body", "Engineering");
        EditorUpdateRequest unknownMember = updateRequest(
                7L,
                null,
                null,
                null,
                null,
                List.of("Missing")
        );
        when(editorRepository.findById(7L)).thenReturn(Optional.of(editor));
        when(userRepository.findAllByNameIn(List.of("Missing"))).thenReturn(List.of());

        assertFalse(service.updateDocument(unknownMember));
        verify(editorRepository, never()).save(any(Editor.class));
    }

    @Test
    void returnsFalseWhenDeletingMissingDocument() {
        when(editorRepository.existsById(7L)).thenReturn(false);

        assertFalse(service.deleteDocument(7L));
        verify(editorRepository, never()).deleteById(7L);
    }

    @Test
    void deletesExistingDocumentAndDelegatesCollaborationDeletion() {
        when(editorRepository.existsById(7L)).thenReturn(true);

        assertTrue(service.deleteDocument(7L));
        assertTrue(service.deleteCollaborationDocument(7L));

        verify(editorRepository, org.mockito.Mockito.times(2)).deleteById(7L);
        verify(editorRepository, org.mockito.Mockito.times(2)).existsById(7L);
    }

    private Editor editor(Long id, String name, String content, String department) {
        Editor editor = new Editor();
        editor.setId(id);
        editor.setName(name);
        editor.setContent(content);
        editor.setDepartment(department);
        editor.setTime(LocalDateTime.of(2026, 1, 1, 9, 0));
        return editor;
    }

    private EditorMember member(Long editorId, Integer userId) {
        EditorMember member = new EditorMember();
        member.setEditorId(editorId);
        member.setUserId(userId);
        return member;
    }

    private User user(Integer id, String name) {
        User user = new User();
        user.setId(id);
        user.setName(name);
        return user;
    }

    private CollaborationDocumentDto collaborationDto(String name, List<String> members) {
        CollaborationDocumentDto dto = new CollaborationDocumentDto();
        dto.setName(name);
        dto.setContent("Body");
        dto.setMembers(members);
        return dto;
    }

    private EditorUpdateRequest updateRequest(
            Long id,
            String name,
            String content,
            String department,
            LocalDateTime time,
            List<String> members) {
        EditorUpdateRequest request = new EditorUpdateRequest();
        request.setId(id);
        EditorUpdateRequest.Patch patch = new EditorUpdateRequest.Patch();
        patch.setName(name);
        patch.setContent(content);
        patch.setDepartment(department);
        patch.setTime(time);
        patch.setMembers(members);
        request.setPatch(patch);
        return request;
    }
}
