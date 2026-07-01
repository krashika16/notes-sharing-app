package com.notes.backend.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.notes.backend.entity.Note;
import com.notes.backend.entity.User;
import com.notes.backend.repository.NoteRepository;
import com.notes.backend.repository.UserRepository;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = "http://localhost:3000")
public class NoteController {

    @Autowired
    private NoteRepository noteRepository;

    @Autowired
    private UserRepository userRepository;

    // GET USER NOTES
    @GetMapping("/user/{userId}")
    public List<Note> getNotes(@PathVariable Long userId) {
        return noteRepository.findByUserId(userId);
    }

    // 🔹 SEARCH NOTES
    @GetMapping("/search/{userId}")
    public List<Note> searchNotes(
            @PathVariable Long userId,
            @RequestParam String keyword
    ) {
        return noteRepository.searchNotes(userId, keyword);
    }

    // ADD NOTE WITH FILE
    @PostMapping("/upload/{userId}")
    public Note addNote(
            @PathVariable Long userId,
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "color", required = false) String color,
            @RequestParam(value = "file", required = false) MultipartFile file
    ) throws IOException {

        User user = userRepository.findById(userId).orElseThrow();

        Note note = new Note();

        note.setTitle(title);
        note.setContent(content);
        note.setCategory(category);
        note.setColor(color);
        note.setUser(user);

        if (file != null && !file.isEmpty()) {
            note.setFileName(file.getOriginalFilename());
            note.setFileType(file.getContentType());
            note.setFileData(file.getBytes());
        }

        return noteRepository.save(note);
    }

    // UPDATE NOTE
    @PutMapping("/{id}")
    public Note update(@PathVariable Long id, @RequestBody Note note) {

        Note existing = noteRepository.findById(id).orElseThrow();

        existing.setTitle(note.getTitle());
        existing.setContent(note.getContent());
        existing.setCategory(note.getCategory());
        existing.setColor(note.getColor());

        return noteRepository.save(existing);
    }

    // DELETE NOTE
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        noteRepository.deleteById(id);
    }

    // PIN NOTE
    @PutMapping("/pin/{id}")
    public Note togglePin(@PathVariable Long id) {

        Note note = noteRepository.findById(id).orElseThrow();

        note.setPinned(!note.isPinned());

        return noteRepository.save(note);
    }

}
