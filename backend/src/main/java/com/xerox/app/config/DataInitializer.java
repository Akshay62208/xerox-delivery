package com.xerox.app.config;

import com.xerox.app.entity.User;
import com.xerox.app.enums.Role;
import com.xerox.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedShops();
        seedDeliveryRiders();
    }

    private void seedAdmin() {
        if (!userRepository.existsByEmail("admin@xerox.com")) {
            User admin = User.builder()
                    .name("System Administrator")
                    .email("admin@xerox.com")
                    .password(passwordEncoder.encode("admin123"))
                    .phone("9999999999")
                    .role(Role.ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            log.info("Seeded default administrator: admin@xerox.com / admin123");
        }
    }

    private void seedShops() {
        seedShopIfMissing("shop1@xerox.com", "City Xerox Central", "Central Library Campus, Ground Floor", "9000000001");
        seedShopIfMissing("shop2@xerox.com", "TechPrint Station", "Engineering Block & CS Dept, Gate 1", "9000000002");
        seedShopIfMissing("shop3@xerox.com", "Hostel PrintHub", "Hostel Zone North, Near Boys Hostel Block A", "9000000003");
    }

    private void seedShopIfMissing(String email, String shopName, String address, String phone) {
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isEmpty()) {
            User shop = User.builder()
                    .name(shopName)
                    .email(email)
                    .password(passwordEncoder.encode("password123"))
                    .phone(phone)
                    .role(Role.SHOP)
                    .shopName(shopName)
                    .address(address)
                    .active(true)
                    .build();
            userRepository.save(shop);
            log.info("Seeded Xerox Shop: {} ({})", shopName, address);
        } else {
            // Update address if missing
            User shop = existing.get();
            if (shop.getAddress() == null || shop.getAddress().isBlank()) {
                shop.setAddress(address);
                shop.setShopName(shopName);
                userRepository.save(shop);
            }
        }
    }

    private void seedDeliveryRiders() {
        // Requested contact numbers: 8861559878, 6361606007, 8088403530
        seedDeliveryRider("delivery1@xerox.com", "Rider Vikram (North Campus)", "8861559878");
        seedDeliveryRider("delivery2@xerox.com", "Rider Rahul (Hostel Express)", "6361606007");
        seedDeliveryRider("delivery3@xerox.com", "Rider Kiran (Library & South)", "8088403530");
    }

    private void seedDeliveryRider(String email, String name, String phone) {
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isEmpty()) {
            User rider = User.builder()
                    .name(name)
                    .email(email)
                    .password(passwordEncoder.encode("password123"))
                    .phone(phone)
                    .role(Role.DELIVERY)
                    .address("Campus Delivery Hub")
                    .active(true)
                    .build();
            userRepository.save(rider);
            log.info("Seeded Delivery Rider: {} (Phone: {})", name, phone);
        } else {
            // Ensure exact phone number is updated
            User rider = existing.get();
            rider.setPhone(phone);
            rider.setName(name);
            userRepository.save(rider);
            log.info("Updated Delivery Rider Phone: {} -> {}", name, phone);
        }
    }
}
