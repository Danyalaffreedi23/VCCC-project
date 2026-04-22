#include<iostream>
#include<iomanip>
#include<string>
using namespace std;

int main()
{
	double length, width, area;
	string answer;
	cout << "is the shape a rectangle or a square? " << endl;
	cin >> answer;

	if (answer == "rectangle") // == is for comparison
	{
		cout << "enter the length and width: ";
		cin >> length >> width;
		area = length * width;
		cout << "the area is " << area << endl;

	}
	else
	{
		cout << "enter the sides of the square: ";
		cin >> length;
		area = length * length;
		cout << "The area is:" << area << endl;




	}






}

