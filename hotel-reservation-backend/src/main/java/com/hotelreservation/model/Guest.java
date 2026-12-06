package com.hotelreservation.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Entity
@Table(name = "guests")
public class Guest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "guest_id")
    private Long guestId;

    @Column(name = "guest_code", nullable = false, unique = true, length = 30)
    private String guestCode;

    @NotBlank(message = "Full name is required")
    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Invalid phone format")
    @Column(name = "phone", nullable = false, length = 25)
    private String phone;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Column(name = "email", nullable = false, length = 120)
    private String email;

    @Column(name = "address", length = 255)
    private String address;

    @NotBlank(message = "Identity type is required")
    @Column(name = "identity_type", nullable = false, length = 50)
    private String identityType;

    @NotBlank(message = "Identity reference is required")
    @Column(name = "identity_reference", nullable = false, length = 80)
    private String identityReference;

    public Guest() {}

    public Long getGuestId() { return guestId; }
    public void setGuestId(Long guestId) { this.guestId = guestId; }

    public String getGuestCode() { return guestCode; }
    public void setGuestCode(String guestCode) { this.guestCode = guestCode; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getIdentityType() { return identityType; }
    public void setIdentityType(String identityType) { this.identityType = identityType; }

    public String getIdentityReference() { return identityReference; }
    public void setIdentityReference(String identityReference) { this.identityReference = identityReference; }
}
