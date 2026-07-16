package com.scienceacademy.security;

import com.scienceacademy.entity.User;
import com.scienceacademy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserPrincipal loadUserByUsername(String emailOrUsername) throws UsernameNotFoundException {
        User user = userRepository.findByEmailIgnoreCase(emailOrUsername)
                .or(() -> userRepository.findByUsernameIgnoreCase(emailOrUsername))
                .orElseThrow(() -> new UsernameNotFoundException("No user found for: " + emailOrUsername));
        return new UserPrincipal(user);
    }

    public UserPrincipal loadUserById(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UsernameNotFoundException("No user found for id: " + id));
        return new UserPrincipal(user);
    }
}
