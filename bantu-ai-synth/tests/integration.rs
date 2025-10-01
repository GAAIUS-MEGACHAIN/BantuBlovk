//! Integration tests for Bantu AI Synth
use bantu_ai_synth::TextSynth;

#[test]
fn test_text_synthesis() {
    let synth = TextSynth::new("modelA");
    let output = synth.synthesize("prompt");
    // Validate output
    assert!(output.len() > 0);
}
