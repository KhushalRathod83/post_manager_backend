class PostModel {
  final String content;
  final List<String> platforms;
  final DateTime scheduledDate;

  PostModel({
    required this.content, 
    required this.platforms, 
    required this.scheduledDate
  });

  Map<String, dynamic> toJson() => {
    "content": content,
    "platforms": platforms,
    "scheduledDate": scheduledDate.toIso8601String(),
  };
}