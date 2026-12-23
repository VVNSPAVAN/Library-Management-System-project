package com.vicky.library_backend.mapper;

import com.vicky.library_backend.dto.BorrowerRecordRequestDto;
import com.vicky.library_backend.dto.BorrowerRecordResponseDto;
import com.vicky.library_backend.model.BorrowerRecord;
import com.vicky.library_backend.model.enums.BorrowStatus;
import org.springframework.stereotype.Component;

@Component
public class BorrowerRecordMapper {

    public BorrowerRecordResponseDto mapToResponseDto(BorrowerRecord borrowerRecord) {
        BorrowerRecordResponseDto responseDto = new BorrowerRecordResponseDto();

        responseDto.setId(borrowerRecord.getId());
        responseDto.setBook(borrowerRecord.getBook().getTitle());
        responseDto.setBorrower(borrowerRecord.getBorrower().getName());
        responseDto.setIssueDate(borrowerRecord.getIssuedate());
        responseDto.setDueDate(borrowerRecord.getDuedate());
        responseDto.setReturnDate(borrowerRecord.getReturndate());
        responseDto.setStatus(borrowerRecord.getBorrowStatus().name());
        return responseDto;
    }
}
