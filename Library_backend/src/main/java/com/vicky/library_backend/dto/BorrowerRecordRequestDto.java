package com.vicky.library_backend.dto;

import java.time.LocalDate;

public class BorrowerRecordRequestDto {
    private Long bookTaken;
    private Long borrower;
    private LocalDate issuedDate;
    private LocalDate dueDate;

    public Long getBookTaken() {
        return bookTaken;
    }

    public void setBookTaken(Long bookTaken) {
        this.bookTaken = bookTaken;
    }

    public Long getBorrower() {
        return borrower;
    }

    public void setBorrower(Long borrower) {
        this.borrower = borrower;
    }

    public LocalDate getIssuedDate() {
        return issuedDate;
    }

    public void setIssuedDate(LocalDate issuedDate) {
        this.issuedDate = issuedDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

}
