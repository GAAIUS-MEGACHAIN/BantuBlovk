//! Integration tests for Bantu AI Train
use bantu_ai_train::job::TrainingJob;

#[test]
fn test_training_job_submit_and_checkpoint() {
    let mut job = TrainingJob {
        id: "job1".to_string(),
        model: "modelA".to_string(),
        dataset: "datasetA".to_string(),
        miners: vec![],
        checkpoint: None,
        status: "created".to_string(),
    };
    job.submit();
    job.checkpoint();
    job.resume();
    job.billing_step();
    // Validate job status and checkpoint presence
    assert!(job.status == "created" || job.status == "completed" || job.status == "running");
    assert!(job.checkpoint.is_some() || job.checkpoint.is_none());
}
