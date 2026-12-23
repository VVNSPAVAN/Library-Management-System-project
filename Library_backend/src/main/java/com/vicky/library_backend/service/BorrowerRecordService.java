package com.vicky.library_backend.service;

import com.vicky.library_backend.dto.BorrowerRecordRequestDto;
import com.vicky.library_backend.dto.BorrowerRecordResponseDto;
import com.vicky.library_backend.mapper.BorrowerRecordMapper;
import com.vicky.library_backend.model.Book;
import com.vicky.library_backend.model.Borrower;
import com.vicky.library_backend.model.BorrowerRecord;
import com.vicky.library_backend.model.enums.BorrowStatus;
import com.vicky.library_backend.repository.BookRepository;
import com.vicky.library_backend.repository.BorrowerRecordRepository;
import com.vicky.library_backend.repository.BorrowerRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class BorrowerRecordService {
    private final BorrowerRecordRepository borrowerRecordRepository;
    private final BookRepository bookRepository;
    private final BorrowerRepository borrowerRepository;
    private final BorrowerRecordMapper borrowerRecordMapper;
    public BorrowerRecordService(BorrowerRecordRepository borrowerRecordRepository,
                                 BookRepository bookRepository,
                                 BorrowerRepository borrowerRepository,
                                 BorrowerRecordMapper borrowerRecordMapper) {
        this.borrowerRecordRepository = borrowerRecordRepository;
        this.bookRepository = bookRepository;
        this.borrowerRepository = borrowerRepository;
        this.borrowerRecordMapper = borrowerRecordMapper;
    }

    @Transactional
    public void issueBook(BorrowerRecordRequestDto dto) {
        Book book = bookRepository.findById(dto.getBookTaken())
                .orElseThrow(() -> new RuntimeException("Book not found"));
        Borrower borrower = borrowerRepository.findById(dto.getBorrower())
                .orElseThrow(() -> new RuntimeException("Borrower not found"));

        if(book.getAvailablebooks() <= 0){
            throw new RuntimeException("Book has no available Books");
        }
        book.setAvailablebooks(book.getAvailablebooks() - 1);

        LocalDate issueRecordDate = dto.getIssuedDate() != null ? dto.getIssuedDate() : LocalDate.now();
        LocalDate dueRecordDate = dto.getDueDate() != null ? dto.getDueDate() : LocalDate.now().plusDays(7);

        BorrowerRecord borrowerRecord = new BorrowerRecord();

        borrowerRecord.setBook(book);
        borrowerRecord.setBorrower(borrower);
        borrowerRecord.setIssuedate(issueRecordDate);
        borrowerRecord.setDuedate(dueRecordDate);
        borrowerRecord.setBorrowStatus(BorrowStatus.ISSUED);

        borrowerRecordRepository.save(borrowerRecord);
    }

    public List<BorrowerRecordResponseDto> findall() {
        List<BorrowerRecord> borrowerRecords = borrowerRecordRepository.findAll();
        return borrowerRecords.stream()
                .map(borrowerRecordMapper::mapToResponseDto)
                .toList();
    }

    public BorrowerRecordResponseDto getRecordById(Long id) {

        BorrowerRecord record = borrowerRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found"));

        return borrowerRecordMapper.mapToResponseDto(record);
    }

    public List<BorrowerRecordResponseDto> getBorrowerHistory(Long studentId) {
        List<BorrowerRecord> record = borrowerRecordRepository.findByBorrowerBorrowerId(studentId);
        return record.stream()
                .map(borrowerRecordMapper::mapToResponseDto)
                .toList();
    }

    @Transactional
    public BorrowerRecord returnBook(Long id) {
        BorrowerRecord record = borrowerRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found"));

        if (record.getBorrowStatus() == BorrowStatus.RETURNED) {
            throw new RuntimeException("Book already returned");
        }

        record.setReturndate(LocalDate.now());

        Book book = record.getBook();

        if(book.getAvailablebooks() > book.getTotalbooks()){
            throw new RuntimeException("Available Books is greater than Book Total"); 
        }

        book.setAvailablebooks(book.getAvailablebooks() + 1);

        record.setBorrowStatus(BorrowStatus.RETURNED);

        bookRepository.save(book);

        return borrowerRecordRepository.save(record);
    }
}
