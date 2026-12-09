package com.smartspend.service;

import com.smartspend.dto.IncomeDto.*;
import com.smartspend.dto.PageResponse;
import com.smartspend.entity.Income;
import com.smartspend.entity.IncomeSource;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.IncomeRepository;
import com.smartspend.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class IncomeService {

    private static final LocalDate MIN_DATE = LocalDate.of(1900, 1, 1);
    private static final LocalDate MAX_DATE = LocalDate.of(2999, 12, 31);

    private final IncomeRepository incomes;
    private final UserRepository users;

    public IncomeService(IncomeRepository incomes, UserRepository users) {
        this.incomes = incomes;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public PageResponse<IncomeResponse> list(Long uid, LocalDate from, LocalDate to, IncomeSource source, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "incomeDate", "id"));
        var result = incomes.search(uid, from == null ? MIN_DATE : from, to == null ? MAX_DATE : to, source, pageable);
        return PageResponse.from(result.map(IncomeResponse::from));
    }

    @Transactional
    public IncomeResponse create(Long uid, IncomeRequest req) {
        Income income = new Income();
        income.setUser(users.getReferenceById(uid));
        apply(income, req);
        return IncomeResponse.from(incomes.save(income));
    }

    @Transactional
    public IncomeResponse update(Long uid, Long id, IncomeRequest req) {
        Income income = find(uid, id);
        apply(income, req);
        return IncomeResponse.from(income); // changes are saved automatically at commit (dirty checking)
    }

    @Transactional
    public void delete(Long uid, Long id) {
        incomes.delete(find(uid, id));
    }

    private Income find(Long uid, Long id) {
        // Filtering by user id means one user can never touch another user's record.
        return incomes.findByIdAndUserId(id, uid).orElseThrow(() -> new ResourceNotFoundException("Income not found"));
    }

    private void apply(Income i, IncomeRequest r) {
        i.setSource(r.source());
        i.setAmount(r.amount());
        i.setIncomeDate(r.incomeDate());
        i.setDescription(r.description() == null || r.description().isBlank() ? null : r.description().trim());
    }
}
