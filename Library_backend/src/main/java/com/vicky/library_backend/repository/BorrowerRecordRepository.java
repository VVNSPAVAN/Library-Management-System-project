package com.vicky.library_backend.repository;


import com.vicky.library_backend.model.BorrowerRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BorrowerRecordRepository extends JpaRepository<BorrowerRecord, Long> {

    List<BorrowerRecord> findByBorrowerBorrowerId(Long studentId);
}
