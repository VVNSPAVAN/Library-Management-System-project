package com.vicky.library_backend.Controller;

import com.vicky.library_backend.dto.BorrowerRecordRequestDto;
import com.vicky.library_backend.dto.BorrowerRecordResponseDto;
import com.vicky.library_backend.model.BorrowerRecord;
import com.vicky.library_backend.service.BorrowerRecordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/borrow-records")
public class BorrowerRecordController {
    private final BorrowerRecordService borrowerRecordService;
    public BorrowerRecordController(BorrowerRecordService borrowerRecordService) {
        this.borrowerRecordService = borrowerRecordService;
    }

    @PostMapping
    public ResponseEntity<String> issueBook(@RequestBody BorrowerRecordRequestDto dto){
        borrowerRecordService.issueBook(dto);
        return ResponseEntity.ok("Book issued successfully!");
    }

    @GetMapping
    public List<BorrowerRecordResponseDto> getAllBorrowerRecords(){
        return borrowerRecordService.findall();
    }

    @GetMapping("/{id}")
    public BorrowerRecordResponseDto getBorrowerRecordById(@PathVariable Long id){
        return borrowerRecordService.getRecordById(id);
    }

    @GetMapping("/student/{studentId}")
    public List<BorrowerRecordResponseDto> getBorrowerRecordByStudentId(@PathVariable Long studentId){
        return borrowerRecordService.getBorrowerHistory(studentId);
    }

    //@GetMapping("/active")

    @PatchMapping("/{id}/return")
    public ResponseEntity<BorrowerRecord> returnBook(@PathVariable Long id){
        return ResponseEntity.ok(borrowerRecordService.returnBook(id));
    }
}
