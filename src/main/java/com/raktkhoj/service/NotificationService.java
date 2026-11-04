package com.raktkhoj.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * STUB. Replace the body of notify() with WhatsApp Cloud API / SMS calls (ideally @Async).
 * Nothing else in the app has to change.
 */
@Component
@Slf4j
public class NotificationService {

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRequestCreated(BloodRequestCreated event) {
        event.donors().forEach(d ->
                log.info("[notify] -> donor #{} ({}) for request #{}", d.getId(), d.getName(), event.request().getId()));
    }
}
