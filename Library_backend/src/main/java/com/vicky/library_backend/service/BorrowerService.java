package com.vicky.library_backend.service;

import com.vicky.library_backend.model.Borrower;
import com.vicky.library_backend.repository.BorrowerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.channels.FileChannel;
import java.util.*;

@Service
public class BorrowerService {
    private final BorrowerRepository borrowerRepository;
    public BorrowerService(BorrowerRepository borrowerRepository) {
        this.borrowerRepository = borrowerRepository;
    }

    public List<Borrower> findall() {
        return borrowerRepository.findAll();
    }

    public Borrower save(Borrower borrower) {
        return borrowerRepository.save(borrower);
    }

    public Optional<Borrower> findById(Long id) {
        return borrowerRepository.findById(id);
    }

    public Borrower updateBorrower(Long id, Borrower updatedBorrower) {
        Borrower existingBorrower =  borrowerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Borrower not found"));
        existingBorrower.setName(updatedBorrower.getName());
        existingBorrower.setEmail(updatedBorrower.getEmail());
        existingBorrower.setPhone(updatedBorrower.getPhone());

        return borrowerRepository.save(existingBorrower);
    }
}
