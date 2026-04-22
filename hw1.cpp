#include <iostream>

using namespace std;

int main()
{


	//Question #1

	int day;

	cout << " number of days " << endl;

	cin >> day;

	int y, m, d;
	y = day / 365, m = day % 365 / 30, d = day % 365 % 30;

	cout << day << " days is " << y << " years - " << m << " months - " << d << " days." << endl;

	//Question #2

	int q1, q2, q3, q4, q5;  


	cout << "\nplease enter your score for quiz 1: " << endl;
	cin >> q1;
	
	cout << "\nplease enter your score for quiz 2: " << endl;
	cin >> q2;
	
	cout << "\nplease enter your score for quiz 3:" << endl;
	cin >> q3;
	cout << " ";
	q4 = q1 + q2 + q3;
	cout << "\n";

	cout << q4;
	cout << "\n\n";
	q5 = q4 / 3;
	
	cout << "average score of your 3 quizzes is: " << q5 << " out of 100." << endl;
	



	return 0;  
}





//
////Question #1
//
//int day;
//
//cout << " number of days " << endl;
//
//cin >> day;
//
//int y, m, d;
//y = day / 365, m = day % 365 / 30, d = day % 365 % 30;
//
//cout << day << " days is " << y << " years - " << m << " months - " << d << " days." << endl;
//
////Question #2
//
//int q1, q2, q3, q4, q5;
//
//
//cout << "\nplease enter your score for quiz 1: " << endl;
//cin >> q1;
//
//cout << "\nplease enter your score for quiz 2: " << endl;
//cin >> q2;
//
//cout << "\nplease enter your score for quiz 3:" << endl;
//cin >> q3;
//cout << " ";
//q4 = q1 + q2 + q3;
//cout << "\n";
//
//cout << q4;
//cout << "\n\n";
//q5 = q4 / 3;
//
//cout << "average score of your 3 quizzes is: " << q5 << " out of 100." << endl;
//
//
//
//
//return 0;
//}