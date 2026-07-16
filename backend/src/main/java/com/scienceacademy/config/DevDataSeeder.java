package com.scienceacademy.config;

import com.scienceacademy.entity.Branch;
import com.scienceacademy.entity.Role;
import com.scienceacademy.entity.User;
import com.scienceacademy.repository.BranchRepository;
import com.scienceacademy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds one demo user per role so the four portals can be logged into out of the box.
 * Only runs with the "dev" Spring profile active (see application.yml / docker-compose).
 * Demo password for every seeded account: "Passw0rd!"
 */
@Configuration
@Profile("dev")
@RequiredArgsConstructor
public class DevDataSeeder {

    private final UserRepository userRepository;
    private final BranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seed() {
        return args -> seedData();
    }

    @Transactional
    void seedData() {
        if (userRepository.count() > 0) {
            return;
        }

        Branch branch = new Branch();
        branch.setName("Colombo Main Branch");
        branch.setAddress("123 Galle Road, Colombo 03");
        branch.setContactNumber("+94 11 234 5678");
        branch = branchRepository.save(branch);

        createUser(branch, Role.SUPER_ADMIN, "Ajith Perera", "admin@academy.test", "admin");
        createUser(branch, Role.TEACHER, "Nadeesha Silva", "teacher@academy.test", "teacher");
        createUser(branch, Role.STUDENT, "Kasun Fernando", "student@academy.test", "student");
        createUser(branch, Role.PARENT, "Sunil Fernando", "parent@academy.test", "parent");
    }

    private void createUser(Branch branch, Role role, String fullName, String email, String username) {
        User user = new User();
        user.setBranch(branch);
        user.setRole(role);
        user.setFullName(fullName);
        user.setEmail(email);
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode("Passw0rd!"));
        userRepository.save(user);
    }
}
