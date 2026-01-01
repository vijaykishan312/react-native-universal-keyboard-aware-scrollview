require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name         = "react-native-universal-keyboard-aware-scrollview"
  s.version      = package['version']
  s.summary      = package['description']
  s.description  = <<-DESC
                    A universal keyboard-aware ScrollView for React Native that works correctly 
                    in normal screens, modals, and bottom sheets on both Android and iOS.
                    Uses native keyboard listeners for reliable keyboard height detection.
                   DESC
  s.homepage     = package['homepage']
  s.license      = package['license']
  s.author       = { "Vijay Kishan" => "vijay@aethertech.dev" }
  s.platforms    = { :ios => "12.0" }
  s.source       = { :git => "https://github.com/AetherTechDev/react-native-universal-keyboard-aware-scrollview.git", :tag => "v#{s.version}" }

  s.source_files = "ios/*.{h,m}"
  
  s.dependency "React-Core"
end
