package com.scienceacademy.service;

import com.scienceacademy.dto.FeeStructureRequest;
import com.scienceacademy.dto.FeeStructureResponse;
import com.scienceacademy.entity.FeeStructure;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.FeeStructureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FeeStructureService {

    private final FeeStructureRepository feeStructureRepository;

    @Transactional(readOnly = true)
    public List<FeeStructureResponse> findAll() {
        return feeStructureRepository.findAllByOrderByNameAsc().stream().map(FeeStructureResponse::from).toList();
    }

    @Transactional
    public FeeStructureResponse create(FeeStructureRequest request) {
        FeeStructure fee = new FeeStructure();
        fee.setCategory(request.category());
        fee.setName(request.name());
        fee.setAmount(request.amount());
        fee.setRecurring(request.recurring());
        return FeeStructureResponse.from(feeStructureRepository.save(fee));
    }

    @Transactional
    public FeeStructureResponse update(UUID id, FeeStructureRequest request) {
        FeeStructure fee = feeStructureRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Fee structure not found"));
        fee.setCategory(request.category());
        fee.setName(request.name());
        fee.setAmount(request.amount());
        fee.setRecurring(request.recurring());
        return FeeStructureResponse.from(feeStructureRepository.save(fee));
    }

    @Transactional
    public void delete(UUID id) {
        if (!feeStructureRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Fee structure not found");
        }
        feeStructureRepository.deleteById(id);
    }
}
