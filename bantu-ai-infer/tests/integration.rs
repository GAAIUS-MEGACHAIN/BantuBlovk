//! Integration tests for Bantu AI Infer
use bantu_ai_infer::api::InferenceRequest;

#[test]
fn test_inference_dispatch_and_billing() {
    let mut req = InferenceRequest::new("modelA", "input_data");
    let result = req.dispatch();
    req.bill();
    // Validate result and billing event
    assert!(result.is_ok());
    assert!(req.billing_events().len() > 0);
}
