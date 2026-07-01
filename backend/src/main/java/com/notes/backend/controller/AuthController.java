package com.notes.backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.notes.backend.entity.User;
import com.notes.backend.repository.UserRepository;
import com.notes.backend.security.JwtUtil;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginUser){

        User user = userRepository
                .findByEmail(loginUser.getEmail())
                .orElse(null);

        if(user == null){
            return ResponseEntity.status(401).body("User not found ❌");
        }

        if(user.getPassword().equals(loginUser.getPassword())){

            String token = jwtUtil.generateToken(user.getEmail());

            // RESPONSE MAP
            Map<String,Object> response = new HashMap<>();

            response.put("token",token);
            response.put("user",user);

            return ResponseEntity.ok(response);
        }

        return ResponseEntity.status(401).body("Wrong password ❌");
    }
}
