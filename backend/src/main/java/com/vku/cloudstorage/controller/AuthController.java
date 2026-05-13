package com.vku.cloudstorage.controller;

import com.vku.cloudstorage.dto.request.LoginRequest;
import com.vku.cloudstorage.dto.request.RegisterRequest;
import com.vku.cloudstorage.dto.response.ApiResponse;
import com.vku.cloudstorage.dto.response.JwtResponse;
import com.vku.cloudstorage.dto.response.MessageResponse;
import com.vku.cloudstorage.entity.Role;
import com.vku.cloudstorage.entity.User;
import com.vku.cloudstorage.repository.UserRepository;
import com.vku.cloudstorage.security.CustomUserDetails;
import com.vku.cloudstorage.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<JwtResponse>> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            User user = userDetails.getUser();

            JwtResponse.UserDto userDto = JwtResponse.UserDto.builder()
                    .id(user.getId().toString())
                    .email(user.getEmail())
                    .name(user.getName())
                    .avatar(null)
                    .storageUsed(0L) // Default for now
                    .storageLimit(16106127360L) // 15GB default
                    .build();

            JwtResponse response = JwtResponse.builder()
                    .user(userDto)
                    .accessToken(jwt)
                    .refreshToken(null)
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(ApiResponse.error("Email hoặc mật khẩu không đúng"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<JwtResponse>> registerUser(@RequestBody RegisterRequest signUpRequest) {
        try {
            if (userRepository.existsByEmail(signUpRequest.getEmail())) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Email đã được sử dụng"));
            }

            User user = User.builder()
                    .email(signUpRequest.getEmail())
                    .name(signUpRequest.getName())
                    .password(encoder.encode(signUpRequest.getPassword()))
                    .role(Role.USER)
                    .build();

            userRepository.save(user);

            // Auto login after register
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(signUpRequest.getEmail(), signUpRequest.getPassword()));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            JwtResponse.UserDto userDto = JwtResponse.UserDto.builder()
                    .id(user.getId().toString())
                    .email(user.getEmail())
                    .name(user.getName())
                    .storageUsed(0L)
                    .storageLimit(16106127360L)
                    .build();

            JwtResponse response = JwtResponse.builder()
                    .user(userDto)
                    .accessToken(jwt)
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(ApiResponse.error("Server error: " + e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<MessageResponse>> logoutUser() {
        return ResponseEntity.ok(ApiResponse.successWithMessage("Đăng xuất thành công"));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<JwtResponse.UserDto>> getCurrentUser(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userDetails.getUser();

        JwtResponse.UserDto userDto = JwtResponse.UserDto.builder()
                .id(user.getId().toString())
                .email(user.getEmail())
                .name(user.getName())
                .storageUsed(0L)
                .storageLimit(16106127360L)
                .build();

        return ResponseEntity.ok(ApiResponse.success(userDto));
    }
}
