package com.notes.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.notes.backend.entity.Note;

public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByUserId(Long userId);

    // 🔹 Add this line for search
    @Query("SELECT n FROM Note n WHERE n.user.id = :userId AND (n.title LIKE %:keyword% OR n.content LIKE %:keyword%)")
    List<Note> searchNotes(@Param("userId") Long userId, @Param("keyword") String keyword);

}
