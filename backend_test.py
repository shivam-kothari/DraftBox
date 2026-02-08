import requests
import sys
import json
from datetime import datetime

class DraftBoxAPITester:
    def __init__(self, base_url="https://content-forge-475.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            
            result = {
                "test_name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_data": None,
                "error": None
            }

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    result["response_data"] = response.json()
                except:
                    result["response_data"] = response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text}")
                result["error"] = response.text

            self.test_results.append(result)
            return success, response.json() if success and response.text else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            result = {
                "test_name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": None,
                "success": False,
                "response_data": None,
                "error": str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_generate_content_professional(self):
        """Test content generation with Professional tone"""
        data = {
            "idea": "The importance of continuous learning in tech careers",
            "tone": "Professional"
        }
        success, response = self.run_test(
            "Generate Content - Professional",
            "POST",
            "generate",
            200,
            data=data,
            timeout=60
        )
        
        if success:
            # Validate response structure
            if "linkedin" in response and "twitter" in response:
                linkedin = response["linkedin"]
                twitter = response["twitter"]
                
                # Check LinkedIn content
                if "text" in linkedin and "hashtags" in linkedin:
                    print(f"   LinkedIn text length: {len(linkedin['text'])} chars")
                    print(f"   LinkedIn hashtags: {len(linkedin['hashtags'])} tags")
                else:
                    print("   ⚠️  LinkedIn content missing text or hashtags")
                
                # Check Twitter content
                if "text" in twitter and "hashtags" in twitter:
                    print(f"   Twitter text length: {len(twitter['text'])} chars")
                    print(f"   Twitter hashtags: {len(twitter['hashtags'])} tags")
                    
                    # Validate Twitter character limit
                    if len(twitter['text']) > 280:
                        print(f"   ⚠️  Twitter text exceeds 280 characters: {len(twitter['text'])}")
                else:
                    print("   ⚠️  Twitter content missing text or hashtags")
            else:
                print("   ⚠️  Response missing linkedin or twitter content")
        
        return success, response

    def test_generate_content_witty(self):
        """Test content generation with Witty tone"""
        data = {
            "idea": "Why coffee is a developer's best friend",
            "tone": "Witty"
        }
        return self.run_test(
            "Generate Content - Witty",
            "POST",
            "generate",
            200,
            data=data,
            timeout=60
        )

    def test_generate_content_urgent(self):
        """Test content generation with Urgent tone"""
        data = {
            "idea": "Cybersecurity threats in 2025",
            "tone": "Urgent"
        }
        return self.run_test(
            "Generate Content - Urgent",
            "POST",
            "generate",
            200,
            data=data,
            timeout=60
        )

    def test_generate_content_empathetic(self):
        """Test content generation with Empathetic tone"""
        data = {
            "idea": "Supporting team members during difficult times",
            "tone": "Empathetic"
        }
        return self.run_test(
            "Generate Content - Empathetic",
            "POST",
            "generate",
            200,
            data=data,
            timeout=60
        )

    def test_generate_content_informative(self):
        """Test content generation with Informative tone"""
        data = {
            "idea": "Understanding machine learning basics",
            "tone": "Informative"
        }
        return self.run_test(
            "Generate Content - Informative",
            "POST",
            "generate",
            200,
            data=data,
            timeout=60
        )

    def test_refine_linkedin_content(self):
        """Test content refinement for LinkedIn"""
        data = {
            "platform": "LinkedIn",
            "current_text": "This is a sample LinkedIn post about technology trends.",
            "instruction": "Make it more engaging and add a call to action"
        }
        return self.run_test(
            "Refine LinkedIn Content",
            "POST",
            "refine",
            200,
            data=data,
            timeout=30
        )

    def test_refine_twitter_content(self):
        """Test content refinement for Twitter"""
        data = {
            "platform": "Twitter",
            "current_text": "Tech trends are changing fast!",
            "instruction": "Make it shorter and more punchy"
        }
        return self.run_test(
            "Refine Twitter Content",
            "POST",
            "refine",
            200,
            data=data,
            timeout=30
        )

    def test_generate_missing_idea(self):
        """Test error handling for missing idea"""
        data = {
            "tone": "Professional"
        }
        return self.run_test(
            "Generate - Missing Idea",
            "POST",
            "generate",
            422,  # Validation error
            data=data
        )

    def test_generate_missing_tone(self):
        """Test error handling for missing tone"""
        data = {
            "idea": "Test idea"
        }
        return self.run_test(
            "Generate - Missing Tone",
            "POST",
            "generate",
            422,  # Validation error
            data=data
        )

    def test_generate_invalid_tone(self):
        """Test error handling for invalid tone"""
        data = {
            "idea": "Test idea",
            "tone": "InvalidTone"
        }
        return self.run_test(
            "Generate - Invalid Tone",
            "POST",
            "generate",
            422,  # Validation error
            data=data
        )

def main():
    print("🚀 Starting DraftBox API Testing...")
    print("=" * 50)
    
    tester = DraftBoxAPITester()
    
    # Test basic connectivity
    print("\n📡 Testing Basic Connectivity...")
    tester.test_root_endpoint()
    
    # Test content generation with all tones
    print("\n🎨 Testing Content Generation...")
    tester.test_generate_content_professional()
    tester.test_generate_content_witty()
    tester.test_generate_content_urgent()
    tester.test_generate_content_empathetic()
    tester.test_generate_content_informative()
    
    # Test content refinement
    print("\n✨ Testing Content Refinement...")
    tester.test_refine_linkedin_content()
    tester.test_refine_twitter_content()
    
    # Test error handling
    print("\n🛡️ Testing Error Handling...")
    tester.test_generate_missing_idea()
    tester.test_generate_missing_tone()
    tester.test_generate_invalid_tone()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("❌ Some tests failed. Check the output above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())